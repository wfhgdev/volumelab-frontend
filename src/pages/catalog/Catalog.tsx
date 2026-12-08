import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { Rating } from '@/components/atoms/Rating/Rating'
import { CatalogFooter } from '@/components/molecules/CatalogFooter/CatalogFooter'
import {
  FilterChipList,
  type FilterChipOption,
} from '@/components/molecules/FilterChipList/FilterChipList'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { SearchBar } from '@/components/molecules/SearchBar/SearchBar'
import { TabBar, type TabBarOption } from '@/components/molecules/TabBar/TabBar'
import { ExerciseList } from '@/components/organisms/ExerciseList/ExerciseList'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { useCatalog } from '@/hooks/useCatalog'
import { PATHS } from '@/routes/paths'
import { getCurrentUser } from '@/services/authService'
import { listWeightHistory } from '@/services/weightHistoryService'
import { addExerciseToActiveSession, createWorkoutSession } from '@/services/workoutSessionService'
import { getLatestBodyweightKg, getLocalTodayIsoDate } from '@/utils/activeSession'
import { getSessionContext, getSessionPath, withSessionContext } from '@/utils/sessionNavigation'
import type {
  CatalogTab,
  ExerciseCatalogItem,
  PublicSessionCatalogItem,
} from '@/types/catalog'

const STATUS_NOTICE_DURATION_MS = 3500
const SESSION_SKELETON_ITEMS = [0, 1, 2, 3, 4]
const DEFAULT_SESSION_TITLE = 'Sesión de entrenamiento'

const CATALOG_TABS: ReadonlyArray<TabBarOption<CatalogTab>> = [
  { id: 'exercises', label: 'Ejercicios', controlsId: 'catalog-panel-exercises' },
  { id: 'public-sessions', label: 'Sesiones públicas', controlsId: 'catalog-panel-sessions' },
]

type PublicSessionsSectionProps = {
  sessions: ReadonlyArray<PublicSessionCatalogItem>
  isLoading: boolean
  isLoadingMore: boolean
  hasMore: boolean
  error: string | null
  onRetry: () => void
  onLoadMore: () => void
}

function PublicSessionsSection({
  sessions,
  isLoading,
  isLoadingMore,
  hasMore,
  error,
  onRetry,
  onLoadMore,
}: PublicSessionsSectionProps) {
  if (isLoading && sessions.length === 0) {
    return (
      <div
        role="status"
        aria-label="Cargando sesiones públicas"
        className="mt-4 flex flex-col gap-3 pb-4"
      >
        <span className="sr-only">Cargando sesiones públicas</span>
        {SESSION_SKELETON_ITEMS.map((item) => (
          <div
            key={item}
            aria-hidden="true"
            className="flex animate-pulse flex-col gap-2 rounded-2xl bg-surface p-4"
          >
            <div className="h-4 w-3/5 rounded bg-surface-2" />
            <div className="h-3.5 w-2/5 rounded bg-surface-2" />
          </div>
        ))}
      </div>
    )
  }

  if (error && sessions.length === 0) {
    return (
      <div
        role="alert"
        className="mt-4 flex flex-col items-center justify-center gap-4 rounded-2xl bg-surface px-5 py-8 text-center"
      >
        <p className="text-sm text-danger">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-full bg-surface-2 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
        >
          Reintentar
        </button>
      </div>
    )
  }

  if (!isLoading && !error && sessions.length === 0) {
    return (
      <div className="mt-4 flex flex-col items-center justify-center px-5 py-12 text-center">
        <p className="text-sm text-muted">No se encontraron sesiones públicas.</p>
      </div>
    )
  }

  return (
    <div className="mt-4 flex flex-col gap-4 pb-4">
      <ul className="flex flex-col gap-3">
        {sessions.map((session) => {
          const title = session.title?.trim() || 'Sesión sin título'
          const hasRating = session.score != null && session.score.total_rates > 0

          return (
            <li key={session.id}>
              <article className="flex flex-col gap-1.5 rounded-2xl bg-surface p-4">
                <h2 className="truncate text-base font-semibold text-white">{title}</h2>
                <div className="flex items-center gap-1.5 text-sm text-muted">
                  <time dateTime={session.session_date}>{session.session_date}</time>
                  {hasRating && session.score && (
                    <>
                      <span aria-hidden="true">·</span>
                      <Rating value={session.score.avg_rate} />
                    </>
                  )}
                </div>
              </article>
            </li>
          )
        })}
      </ul>

      {error && (
        <div role="alert" className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm text-danger">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer rounded-full bg-surface-2 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
          >
            Reintentar
          </button>
        </div>
      )}

      {hasMore && (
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

type StatusNotice = {
  message: string
  isError: boolean
}

type CatalogProps = {
  onLogout: () => void
}

export function Catalog({ onLogout }: CatalogProps) {
  const navigate = useNavigate()
  const { search } = useLocation()
  const targetSessionId = getSessionContext(search)
  const {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    muscleGroups,
    selectedMuscleGroupId,
    setSelectedMuscleGroupId,
    exercises,
    isLoadingExercises,
    isLoadingMoreExercises,
    hasMoreExercises,
    exercisesError,
    loadMoreExercises,
    retryExercises,
    publicSessions,
    isLoadingSessions,
    isLoadingMoreSessions,
    hasMoreSessions,
    sessionsError,
    loadMoreSessions,
    retrySessions,
    publicExercisesCount,
    publicExercisesLimit,
    publicSessionsCount,
    publicSessionsLimit,
  } = useCatalog()

  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [statusNotice, setStatusNotice] = useState<StatusNotice | null>(null)
  const [isCreatingSession, setIsCreatingSession] = useState(false)
  const noticeTimerRef = useRef<number | null>(null)
  const searchTriggerRef = useRef<HTMLButtonElement>(null)
  const isAddingExerciseRef = useRef(false)
  const isCreatingSessionRef = useRef(false)

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current)
      }
    }
  }, [])

  const filterOptions = useMemo<ReadonlyArray<FilterChipOption>>(
    () => [
      { id: null, label: 'Todos' },
      ...muscleGroups.map((group) => ({ id: group.id, label: group.name })),
    ],
    [muscleGroups],
  )

  function showStatusNotice(message: string, isError = false) {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current)
    }
    setStatusNotice({ message, isError })
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice(null)
      noticeTimerRef.current = null
    }, STATUS_NOTICE_DURATION_MS)
  }

  function handleSelectExercise(exerciseId: number) {
    navigate(withSessionContext(PATHS.EXERCISE_DETAIL.replace(':id', String(exerciseId)), targetSessionId))
  }

  async function handleAddExercise(exercise: ExerciseCatalogItem) {
    if (isAddingExerciseRef.current) {
      return
    }
    isAddingExerciseRef.current = true

    try {
      const result = await addExerciseToActiveSession(exercise.id, exercise.type, targetSessionId)
      if (result.createdNewSession) {
        showStatusNotice(`Sesión iniciada y "${exercise.name}" añadido (serie 1).`)
      } else if (result.isAdditionalSet) {
        showStatusNotice(
          `Serie ${result.workoutSet.set_number} de "${exercise.name}" añadida a la sesión actual.`,
        )
      } else {
        showStatusNotice(`"${exercise.name}" añadido a la sesión actual.`)
      }
    } catch (error) {
      showStatusNotice(
        error instanceof Error
          ? error.message
          : 'No se pudo añadir el ejercicio a la sesión actual.',
        true,
      )
    } finally {
      isAddingExerciseRef.current = false
    }
  }

  async function handleCreateClick() {
    if (activeTab === 'exercises') {
      navigate(withSessionContext(PATHS.CREATE_EXERCISE, targetSessionId))
      return
    }

    if (isCreatingSessionRef.current) {
      return
    }
    isCreatingSessionRef.current = true
    setIsCreatingSession(true)

    try {
      const user = await getCurrentUser()
      const weights = await listWeightHistory({ user_id: user.id, limit: 100 })
      const created = await createWorkoutSession({
        title: DEFAULT_SESSION_TITLE,
        session_date: getLocalTodayIsoDate(),
        public: false,
        status: 'ABIERTO',
        week_id: null,
        current_bodyweight_kg: getLatestBodyweightKg(weights),
      })
      navigate(getSessionPath(created.id))
    } catch (error) {
      showStatusNotice(
        error instanceof Error ? error.message : 'No se pudo crear la sesión.',
        true,
      )
    } finally {
      isCreatingSessionRef.current = false
      setIsCreatingSession(false)
    }
  }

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

  const isExercisesTab = activeTab === 'exercises'
  const searchLabel = isExercisesTab ? 'Buscar ejercicios' : 'Buscar sesiones públicas'
  const searchPlaceholder = isExercisesTab
    ? 'Buscar ejercicios…'
    : 'Buscar sesiones públicas…'

  const headerContent = (
    <PageHeader
      title="Catálogo"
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
          ariaLabel={isSearchOpen ? 'Cerrar búsqueda' : searchLabel}
          aria-expanded={isSearchOpen}
          aria-controls="catalog-search-bar"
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

  const activePublicCount = isExercisesTab ? publicExercisesCount : publicSessionsCount
  const activePublicLimit = isExercisesTab ? publicExercisesLimit : publicSessionsLimit

  const footerContent = (
    <CatalogFooter
      onCreateClick={() => void handleCreateClick()}
      createLabel={
        isExercisesTab ? '+ Crear ejercicio' : isCreatingSession ? 'Creando sesión…' : '+ Crear sesión'
      }
      quotaLabel={isExercisesTab ? 'públicos' : 'públicas'}
      publicCount={activePublicCount}
      publicLimit={activePublicLimit}
      isLimitReached={isCreatingSession}
    />
  )

  return (
    <AppLayout header={headerContent} footer={footerContent}>
      {isSearchOpen && (
        <SearchBar
          id="catalog-search-bar"
          value={searchQuery}
          label={searchLabel}
          placeholder={searchPlaceholder}
          onChange={setSearchQuery}
          onClose={handleCloseSearch}
          className="mt-4"
        />
      )}

      <TabBar
        tabs={CATALOG_TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        ariaLabel="Secciones del catálogo"
        className="mt-4"
      />

      <div role="status" aria-live="polite" className="sr-only">
        {statusNotice?.message ?? ''}
      </div>

      {statusNotice && (
        <div
          aria-hidden="true"
          className={`mt-3 rounded-xl bg-surface-2 px-4 py-2.5 text-xs font-medium ${
            statusNotice.isError ? 'text-danger' : 'text-accent-light'
          }`}
        >
          {statusNotice.message}
        </div>
      )}

      {activeTab === 'exercises' ? (
        <section
          id="catalog-panel-exercises"
          role="tabpanel"
          aria-label="Ejercicios"
          className="flex min-h-0 flex-1 flex-col"
        >
          <FilterChipList
            options={filterOptions}
            selectedId={selectedMuscleGroupId}
            onSelect={setSelectedMuscleGroupId}
            ariaLabel="Filtrar por grupo muscular"
            className="mt-4 mb-3"
          />

          <ExerciseList
            exercises={exercises}
            isLoading={isLoadingExercises}
            isLoadingMore={isLoadingMoreExercises}
            hasMore={hasMoreExercises}
            error={exercisesError}
            onRetry={retryExercises}
            onLoadMore={loadMoreExercises}
            onSelectExercise={handleSelectExercise}
            onAddExercise={handleAddExercise}
            className="pb-4"
          />
        </section>
      ) : (
        <section
          id="catalog-panel-sessions"
          role="tabpanel"
          aria-label="Sesiones públicas"
          className="flex min-h-0 flex-1 flex-col"
        >
          <PublicSessionsSection
            sessions={publicSessions}
            isLoading={isLoadingSessions}
            isLoadingMore={isLoadingMoreSessions}
            hasMore={hasMoreSessions}
            error={sessionsError}
            onRetry={retrySessions}
            onLoadMore={loadMoreSessions}
          />
        </section>
      )}
    </AppLayout>
  )
}
