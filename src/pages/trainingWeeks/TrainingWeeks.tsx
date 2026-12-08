import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/atoms/button/Button'
import { Card } from '@/components/atoms/card/Card'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import {
  FilterChipList,
  type FilterChipOption,
} from '@/components/molecules/FilterChipList/FilterChipList'
import { Modal } from '@/components/molecules/Modal/Modal'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { SearchBar } from '@/components/molecules/SearchBar/SearchBar'
import { TrainingWeekCard } from '@/components/molecules/TrainingWeekCard/TrainingWeekCard'
import { TrainingWeekModal } from '@/components/organisms/TrainingWeekModal/TrainingWeekModal'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { useTrainingWeeks } from '@/hooks/useTrainingWeeks'
import { PATHS } from '@/routes/paths'
import type { TrainingWeek } from '@/types/training'
import { getLocalTodayIsoDate } from '@/utils/activeSession'
import { filterTrainingWeeks } from '@/utils/trainingWeeks'

const SKELETON_ITEMS = [0, 1, 2, 3]
const STATUS_NOTICE_DURATION_MS = 3500

type TrainingWeeksProps = {
  onLogout: () => void
}

function TrainingWeeksSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando semanas de entrenamiento"
      className="flex flex-col gap-3"
    >
      <span className="sr-only">Cargando semanas de entrenamiento</span>
      {SKELETON_ITEMS.map((item) => (
        <div
          key={item}
          aria-hidden="true"
          className="h-24 animate-pulse rounded-2xl border border-divider bg-surface p-4"
        />
      ))}
    </div>
  )
}

export function TrainingWeeks({ onLogout }: TrainingWeeksProps) {
  const navigate = useNavigate()
  const deleteTitleId = useId()
  const searchTriggerRef = useRef<HTMLButtonElement>(null)
  const noticeTimerRef = useRef<number | null>(null)

  const {
    weeks,
    mesocycles,
    mesocyclesById,
    isLoading,
    error,
    isSaving,
    deletingId,
    reload,
    createWeek,
    updateWeek,
    deleteWeek,
  } = useTrainingWeeks()

  const [selectedMesocycleId, setSelectedMesocycleId] = useState<number | null>(null)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingWeek, setEditingWeek] = useState<TrainingWeek | null>(null)
  const [weekToDelete, setWeekToDelete] = useState<TrainingWeek | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current)
      }
    }
  }, [])

  function showStatusNotice(message: string) {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current)
    }
    setStatusNotice(message)
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice(null)
      noticeTimerRef.current = null
    }, STATUS_NOTICE_DURATION_MS)
  }

  const filterOptions = useMemo<ReadonlyArray<FilterChipOption>>(
    () => [
      { id: null, label: 'Todos' },
      ...mesocycles.map((mesocycle) => ({ id: mesocycle.id, label: mesocycle.name })),
    ],
    [mesocycles],
  )

  const visibleWeeks = useMemo(
    () => filterTrainingWeeks(weeks, mesocyclesById, selectedMesocycleId, searchQuery),
    [mesocyclesById, searchQuery, selectedMesocycleId, weeks],
  )

  const todayIso = getLocalTodayIsoDate()

  function handleToggleSearch() {
    if (isSearchOpen) {
      setIsSearchOpen(false)
      setSearchQuery('')
      return
    }
    setIsSearchOpen(true)
  }

  function handleCloseSearch() {
    setIsSearchOpen(false)
    setSearchQuery('')
    searchTriggerRef.current?.focus()
  }

  function openCreateModal() {
    setEditingWeek(null)
    setIsModalOpen(true)
  }

  function openEditModal(week: TrainingWeek) {
    setEditingWeek(week)
    setIsModalOpen(true)
  }

  async function handleConfirmDelete() {
    if (!weekToDelete || deletingId !== null) {
      return
    }
    setDeleteError(null)
    try {
      await deleteWeek(weekToDelete.id)
      const deletedOrder = weekToDelete.week_order
      setWeekToDelete(null)
      showStatusNotice(`Semana ${deletedOrder} eliminada.`)
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar la semana de entrenamiento.',
      )
    }
  }

  const headerContent = (
    <PageHeader
      title="Semanas"
      leftAction={
        <NavigationMenu
          onSearch={() => setIsSearchOpen(true)}
          onLogout={onLogout}
        />
      }
      rightAction={
        <IconButton
          ref={searchTriggerRef}
          variant={isSearchOpen ? 'surface-accent' : 'surface'}
          size="md"
          ariaLabel={isSearchOpen ? 'Cerrar búsqueda' : 'Buscar semanas'}
          aria-expanded={isSearchOpen}
          aria-controls="training-weeks-search-bar"
          onClick={handleToggleSearch}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16.65" y2="16.65" />
          </svg>
        </IconButton>
      }
    />
  )

  const footerContent =
    !isLoading && !error && mesocycles.length > 0 ? (
      <Button type="button" size="cta" onClick={openCreateModal}>
        + Nueva semana
      </Button>
    ) : undefined

  return (
    <AppLayout
      header={headerContent}
      footer={footerContent}
      mainClassName={`gap-4 pt-4 ${footerContent ? '' : 'pb-6'}`.trim()}
    >
      {isSearchOpen && (
        <SearchBar
          id="training-weeks-search-bar"
          value={searchQuery}
          label="Buscar semanas de entrenamiento"
          placeholder="Buscar por semana, mesociclo o fecha…"
          onChange={setSearchQuery}
          onClose={handleCloseSearch}
        />
      )}

      {mesocycles.length > 0 && (
        <FilterChipList
          options={filterOptions}
          selectedId={selectedMesocycleId}
          onSelect={setSelectedMesocycleId}
          ariaLabel="Filtrar por mesociclo"
        />
      )}

      <div role="status" aria-live="polite" className="sr-only">
        {statusNotice ?? ''}
      </div>

      {statusNotice && (
        <p
          aria-hidden="true"
          className="rounded-xl bg-surface-2 px-4 py-2.5 text-center text-xs font-medium text-accent-light"
        >
          {statusNotice}
        </p>
      )}

      {isLoading && <TrainingWeeksSkeleton />}

      {!isLoading && error && (
        <Card className="border-danger/40 p-6 text-center">
          <div role="alert">
            <h2 className="text-lg font-bold text-white">Error al cargar las semanas</h2>
            <p className="mt-2 text-sm text-danger">{error}</p>
          </div>
          <Button type="button" onClick={reload} className="mt-6">
            Reintentar
          </Button>
        </Card>
      )}

      {!isLoading && !error && mesocycles.length === 0 && (
        <Card className="p-6 text-center">
          <h2 className="text-lg font-bold text-white">No tienes mesociclos todavía</h2>
          <p className="mt-2 text-sm text-muted">
            Crea primero un mesociclo para poder organizar tus semanas de entrenamiento.
          </p>
          <Button type="button" onClick={() => navigate(PATHS.PLANNING)} className="mt-6">
            Ir a Mesociclos
          </Button>
        </Card>
      )}

      {!isLoading && !error && mesocycles.length > 0 && visibleWeeks.length === 0 && (
        <Card className="p-6 text-center">
          <h2 className="text-base font-semibold text-white">
            {weeks.length === 0
              ? 'Aún no has creado semanas'
              : 'No hay semanas que coincidan'}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {weeks.length === 0
              ? 'Pulsa «+ Nueva semana» para planificar tu primera semana de entrenamiento.'
              : 'Prueba con otro mesociclo o limpia el texto de búsqueda.'}
          </p>
        </Card>
      )}

      {!isLoading && !error && visibleWeeks.length > 0 && (
        <ul className="flex flex-col gap-3 pb-2">
          {visibleWeeks.map((week) => (
            <li key={week.id}>
              <TrainingWeekCard
                week={week}
                mesocycle={mesocyclesById.get(week.mesocycle_id)}
                todayIso={todayIso}
                isDeleting={deletingId === week.id}
                onEdit={openEditModal}
                onDelete={(target) => {
                  setDeleteError(null)
                  setWeekToDelete(target)
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <TrainingWeekModal
        open={isModalOpen}
        editingWeek={editingWeek}
        defaultMesocycleId={selectedMesocycleId}
        mesocycles={mesocycles}
        weeks={weeks}
        isSaving={isSaving}
        onClose={() => setIsModalOpen(false)}
        onCreate={async (payload) => {
          const created = await createWeek(payload)
          showStatusNotice(`Semana ${created.week_order} creada.`)
          return created
        }}
        onUpdate={async (weekId, payload) => {
          const updated = await updateWeek(weekId, payload)
          showStatusNotice(`Semana ${updated.week_order} actualizada.`)
          return updated
        }}
      />

      <Modal
        open={weekToDelete !== null}
        onClose={() => setWeekToDelete(null)}
        titleId={deleteTitleId}
        placement="center"
        disableClose={deletingId !== null}
      >
        <div className="p-6">
          <h2 id={deleteTitleId} className="text-lg font-bold text-white">
            ¿Eliminar la semana {weekToDelete?.week_order}?
          </h2>
          <p className="mt-2 text-sm text-muted">
            Esta acción eliminará la semana de entrenamiento de forma permanente.
          </p>
          {deleteError && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {deleteError}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              fullWidth={false}
              disabled={deletingId !== null}
              onClick={() => setWeekToDelete(null)}
              className="px-5"
            >
              Cancelar
            </Button>
            <button
              type="button"
              disabled={deletingId !== null}
              onClick={() => void handleConfirmDelete()}
              className="cursor-pointer rounded-full bg-danger px-5 py-2.5 text-sm font-medium text-on-accent transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deletingId !== null ? 'Eliminando…' : 'Eliminar'}
            </button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  )
}
