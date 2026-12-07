import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/atoms/button/Button'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { Card } from '@/components/atoms/card/Card'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { TabBar, type TabBarOption } from '@/components/molecules/TabBar/TabBar'
import { SearchBar } from '@/components/molecules/SearchBar/SearchBar'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { getCurrentUser } from '@/services/authService'
import { isRequestCanceled } from '@/services/serviceHelper'
import { createWorkoutSession, listOwnWorkoutSessions } from '@/services/workoutSessionService'
import { listWeightHistory } from '@/services/weightHistoryService'
import type { WorkoutSession } from '@/types/training'
import { formatSessionDateEs, getLocalTodayIsoDate, getLatestBodyweightKg } from '@/utils/activeSession'
import {
  DEFAULT_SESSION_TITLE,
  filterSessions,
  getSessionTitle,
  sortSessionsByDateDesc,
  type SessionVisibility,
} from '@/utils/sessionList'
import { getSessionPath } from '@/utils/sessionNavigation'

type SessionsProps = {
  onLogout: () => void
}

type VisibilityFilter = SessionVisibility

const VISIBILITY_TABS: ReadonlyArray<TabBarOption<VisibilityFilter>> = [
  { id: 'private', label: 'Privadas', controlsId: 'sessions-panel-private' },
  { id: 'public', label: 'Públicas', controlsId: 'sessions-panel-public' },
]

function getSessionDetailPath(sessionId: number): string {
  return getSessionPath(sessionId)
}

export function Sessions({ onLogout }: SessionsProps) {
  const navigate = useNavigate()
  const searchTriggerRef = useRef<HTMLButtonElement>(null)
  const [sessions, setSessions] = useState<WorkoutSession[]>([])
  const [userId, setUserId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [visibility, setVisibility] = useState<VisibilityFilter>('private')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setIsLoading(true)
      setError(null)
      try {
        const user = await getCurrentUser(controller.signal)
        if (controller.signal.aborted) return
        setUserId(user.id)

        const list = await listOwnWorkoutSessions(user.id, { signal: controller.signal })
        if (controller.signal.aborted) return
        setSessions(sortSessionsByDateDesc(list))
      } catch (err) {
        if (controller.signal.aborted || isRequestCanceled(err)) {
          return
        }
        setError(err instanceof Error ? err.message : 'No se pudieron cargar las sesiones.')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    void load()
    return () => {
      controller.abort()
    }
  }, [reloadKey])

  const visibleSessions = useMemo(
    () => filterSessions(sessions, visibility, searchQuery),
    [sessions, visibility, searchQuery],
  )

  function handleRetry() {
    setIsLoading(true)
    setError(null)
    setReloadKey((previous) => previous + 1)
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

  async function handleCreateSession() {
    if (isCreating || userId === null) return
    setIsCreating(true)
    setCreateError(null)
    try {
      const weights = await listWeightHistory({ user_id: userId, limit: 100 })
      const latestWeight = getLatestBodyweightKg(weights)
      const created = await createWorkoutSession({
        title: DEFAULT_SESSION_TITLE,
        session_date: getLocalTodayIsoDate(),
        public: false,
        status: 'ABIERTO',
        week_id: null,
        current_bodyweight_kg: latestWeight,
      })
      navigate(getSessionDetailPath(created.id))
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'No se pudo crear la sesión.')
    } finally {
      setIsCreating(false)
    }
  }

  const header = (
    <PageHeader
      title="Sesiones"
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
          ariaLabel={isSearchOpen ? 'Cerrar búsqueda' : 'Buscar sesiones'}
          aria-expanded={isSearchOpen}
          aria-controls="sessions-search-bar"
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

  const footer = (
    <div className="space-y-2">
      {createError && (
        <p role="alert" className="text-center text-sm text-danger">
          {createError}
        </p>
      )}
      <Button
        type="button"
        size="cta"
        onClick={() => void handleCreateSession()}
        disabled={isCreating || userId === null}
      >
        {isCreating ? 'Creando sesión…' : '+ Nueva sesión'}
      </Button>
    </div>
  )

  return (
    <AppLayout header={header} footer={footer} mainClassName="gap-4 pt-4">
      {isSearchOpen && (
        <SearchBar
          id="sessions-search-bar"
          value={searchQuery}
          label="Buscar sesiones por nombre"
          placeholder="Buscar por nombre de la sesión…"
          onChange={setSearchQuery}
          onClose={handleCloseSearch}
        />
      )}

      <TabBar<VisibilityFilter>
        tabs={VISIBILITY_TABS}
        activeTab={visibility}
        onTabChange={setVisibility}
        ariaLabel="Filtrar sesiones por visibilidad"
      />

      <div
        id={visibility === 'private' ? 'sessions-panel-private' : 'sessions-panel-public'}
        role="tabpanel"
      >
      {isLoading && (
        <div className="space-y-3" aria-busy="true">
          <span className="sr-only">Cargando sesiones…</span>
          <div className="h-24 animate-pulse rounded-2xl bg-surface" />
          <div className="h-24 animate-pulse rounded-2xl bg-surface" />
          <div className="h-24 animate-pulse rounded-2xl bg-surface" />
        </div>
      )}

      {!isLoading && error && (
        <Card className="flex flex-col items-center gap-4 border-danger/40 p-6 text-center">
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="cursor-pointer rounded-full bg-surface-2 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
          >
            Reintentar
          </button>
        </Card>
      )}

      {!isLoading && !error && visibleSessions.length === 0 && (
        <Card className="p-6 text-center">
          <h2 className="text-lg font-semibold text-white">
            {sessions.length === 0
              ? 'No hay sesiones creadas'
              : searchQuery.trim()
                ? 'No hay sesiones que coincidan'
                : visibility === 'public'
                  ? 'No hay sesiones públicas'
                  : 'No hay sesiones privadas'}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {sessions.length === 0
              ? 'Pulsa «+ Nueva sesión» para crear tu primera sesión.'
              : searchQuery.trim()
                ? 'Prueba con otro nombre o limpia la búsqueda.'
                : visibility === 'public'
                  ? 'Cuando tengas sesiones públicas, aparecerán aquí.'
                  : 'Cuando tengas sesiones privadas, aparecerán aquí.'}
          </p>
        </Card>
      )}

      {!isLoading && !error && visibleSessions.length > 0 && (
        <ul className="space-y-3 pb-2">
          {visibleSessions.map((session) => {
            const isCompleted = session.status === 'CERRADO'
            return (
              <li key={session.id}>
                <button
                  type="button"
                  onClick={() => navigate(getSessionDetailPath(session.id))}
                  className="block w-full rounded-2xl border border-line bg-surface p-4 text-left transition-colors hover:border-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-white">
                        {getSessionTitle(session)}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {formatSessionDateEs(session.session_date)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                        isCompleted
                          ? 'border border-line text-muted'
                          : 'bg-accent-soft text-accent-light'
                      }`}
                    >
                      {isCompleted ? 'Completada' : 'No completada'}
                    </span>
                  </div>
                  {session.observation?.trim() && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted">{session.observation}</p>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      </div>
    </AppLayout>
  )
}
