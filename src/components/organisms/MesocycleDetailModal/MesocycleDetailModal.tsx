import { useId, useState } from 'react'
import { BackButton } from '@/components/atoms/BackButton/BackButton'
import { Badge } from '@/components/atoms/Badge/Badge'
import { Button } from '@/components/atoms/Button/Button'
import { DeleteButton } from '@/components/atoms/DeleteButton/DeleteButton'
import { FilterChip } from '@/components/atoms/FilterChip/FilterChip'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { ProgressBar } from '@/components/atoms/ProgressBar/ProgressBar'
import { Modal } from '@/components/molecules/Modal/Modal'
import { SessionCard } from '@/components/molecules/SessionCard/SessionCard'
import { useMesocycleWeeks, useMesocycleWeekSessions } from '@/hooks/useMesocycleDetail'
import type { Mesocycle, TrainingWeek } from '@/types/training'
import { formatSessionDate, getLocalDate } from '@/utils/homeData'
import { selectMesocycleWeek } from '@/utils/mesocycles'
import { getMesocycleStatusLabel } from '@/utils/sessionMetadata'
import { getSessionPath } from '@/utils/sessionNavigation'

type MesocycleDetailModalProps = {
  mesocycle: Mesocycle | null
  isDeleting: boolean
  onClose: () => void
  onEdit?: (mesocycle: Mesocycle) => void
  onDelete: (id: number) => Promise<void>
}

function WeekSessions({ week, userId }: { week: TrainingWeek; userId: number }) {
  const { data, error, isLoading, reload } = useMesocycleWeekSessions(userId, week.id)
  const completedSets = data?.reduce((total, entry) => total + entry.completedSets, 0) ?? 0
  const totalSets = data?.reduce((total, entry) => total + entry.totalSets, 0) ?? 0

  return (
    <section aria-label={`Sesiones de la semana ${week.week_order}`} className="flex flex-col gap-4">
      <p className="text-sm text-muted"><time dateTime={week.start_date}>{formatSessionDate(week.start_date)}</time> – <time dateTime={week.end_date}>{formatSessionDate(week.end_date)}</time></p>
      {isLoading && <p role="status" className="py-6 text-center text-sm text-muted">Cargando sesiones…</p>}
      {error && <div role="alert"><p className="text-sm text-danger">{error}</p><Button type="button" variant="outline" size="sm" onClick={reload} className="mt-3">Reintentar</Button></div>}
      {data && data.length === 0 && <p className="rounded-xl bg-surface-2 p-5 text-sm text-muted">Esta semana todavía no tiene sesiones asignadas. Puedes vincularlas desde el editor de una sesión.</p>}
      {data && data.length > 0 && <>
        <ul className="flex flex-col gap-3">
          {data.map(({ session, exerciseCount }) => <li key={session.id}><SessionCard session={session} to={getSessionPath(session.id)} variant="list" exerciseCount={exerciseCount} /></li>)}
        </ul>
        <section className="border-t border-divider pt-4" aria-label="Series de la semana">
          <h3 className="mb-3 text-base font-semibold">Series de la semana</h3>
          <p className="mb-3 text-sm text-accent-light">{completedSets} de {totalSets} series completadas</p>
          <ProgressBar value={completedSets} max={totalSets || 1} label="Series completadas de la semana" />
        </section>
      </>}
    </section>
  )
}

function MesocycleDetail({ mesocycle, isDeleting, onClose, onEdit, onDelete, titleId }: Omit<MesocycleDetailModalProps, 'mesocycle'> & { mesocycle: Mesocycle; titleId: string }) {
  const [selectedWeekId, setSelectedWeekId] = useState<number | null>(null)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const { data: weeks, error, isLoading, reload } = useMesocycleWeeks(mesocycle.id)
  const selectedWeek = selectMesocycleWeek(weeks ?? [], selectedWeekId, getLocalDate())

  function goBack() {
    if (isDeleting) return
    if (isConfirmingDelete) {
      setIsConfirmingDelete(false)
      setDeleteError(null)
      return
    }
    onClose()
  }

  async function confirmDelete() {
    if (isDeleting) return
    setDeleteError(null)
    try { await onDelete(mesocycle.id) } catch (error) { setDeleteError(error instanceof Error ? error.message : 'No se pudo eliminar el mesociclo.') }
  }

  return (
    <div className="flex min-h-0 flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-divider p-4">
        {!isDeleting && <BackButton onClick={goBack} label={isConfirmingDelete ? 'Volver al detalle del mesociclo' : 'Volver a Mesociclos'} />}
        <h2 id={titleId} className="min-w-0 flex-1 break-words text-lg font-bold text-accent-light">{isConfirmingDelete ? 'Eliminar mesociclo' : mesocycle.name}</h2>
        {!isConfirmingDelete && (
          <div className="flex shrink-0 items-center gap-2">
            {onEdit && (
              <IconButton
                variant="surface"
                size="sm"
                ariaLabel={`Editar mesociclo: ${mesocycle.name}`}
                onClick={() => onEdit(mesocycle)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                </svg>
              </IconButton>
            )}
            <DeleteButton label={`Eliminar mesociclo: ${mesocycle.name}`} onClick={() => setIsConfirmingDelete(true)} />
          </div>
        )}
      </header>
      {isConfirmingDelete ? <div className="min-h-0 overflow-y-auto p-5">
        <p className="text-base">¿Quieres eliminar «{mesocycle.name}»?</p>
        <p className="mt-3 text-sm text-muted">Se eliminarán el mesociclo y sus semanas. Las sesiones y sus series se conservarán, pero quedarán sin semana asignada. Esta acción no se puede deshacer.</p>
        {deleteError && <p role="alert" className="mt-4 text-sm text-danger">{deleteError}</p>}
        <div className="mt-6 flex gap-3">
          <Button type="button" size="sm" variant="outline" disabled={isDeleting} onClick={goBack}>Cancelar</Button>
          <Button type="button" size="sm" variant="danger" disabled={isDeleting} onClick={() => void confirmDelete()}>{isDeleting ? 'Eliminando…' : 'Eliminar'}</Button>
        </div>
      </div> : <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">
        <div>
          <Badge>{getMesocycleStatusLabel(mesocycle.status)}</Badge>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted">Inicio</dt><dd className="mt-1"><time dateTime={mesocycle.start_date}>{formatSessionDate(mesocycle.start_date)}</time></dd></div>
            <div><dt className="text-muted">Fin</dt><dd className="mt-1"><time dateTime={mesocycle.end_date}>{formatSessionDate(mesocycle.end_date)}</time></dd></div>
          </dl>
        </div>
        {isLoading && <p role="status" className="text-sm text-muted">Cargando semanas…</p>}
        {error && <div role="alert"><p className="text-sm text-danger">{error}</p><Button type="button" variant="outline" size="sm" onClick={reload} className="mt-3">Reintentar</Button></div>}
        {weeks && weeks.length === 0 && <p className="rounded-xl bg-surface-2 p-5 text-sm text-muted">Este mesociclo todavía no tiene semanas de entrenamiento.</p>}
        {weeks && weeks.length > 0 && <section aria-label="Semanas del mesociclo">
          <h3 className="mb-3 text-base font-semibold">Semanas</h3>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {weeks.map((week) => <FilterChip key={week.id} label={`Sem ${week.week_order}`} isActive={selectedWeek?.id === week.id} onClick={() => setSelectedWeekId(week.id)} aria-controls="mesocycle-week-sessions" />)}
          </div>
        </section>}
        {selectedWeek && <div id="mesocycle-week-sessions"><WeekSessions week={selectedWeek} userId={mesocycle.user_id} /></div>}
      </div>}
    </div>
  )
}

export function MesocycleDetailModal({ mesocycle, ...props }: MesocycleDetailModalProps) {
  const titleId = useId()
  return (
    <Modal open={mesocycle !== null} onClose={props.onClose} titleId={titleId} disableClose={props.isDeleting} className="bg-bg">
      {mesocycle && <MesocycleDetail key={mesocycle.id} mesocycle={mesocycle} {...props} titleId={titleId} />}
    </Modal>
  )
}
