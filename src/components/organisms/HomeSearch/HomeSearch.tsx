import { useEffect, useRef, useState } from 'react'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { SessionCard } from '@/components/molecules/SessionCard/SessionCard'
import { filterSearchSessions, filterSearchWorkouts } from '@/utils/homeData'
import { getSessionPath } from '@/utils/sessionNavigation'
import type { SearchCategory } from '@/utils/homeData'
import type { Workout, WorkoutSession } from '@/types/home'
import './HomeSearch.css'

type HomeSearchProps = { sessions: WorkoutSession[]; userId: number; workouts: Workout[]; isLoading: boolean; error: string; onClose: () => void; onRetry: () => void }

export function HomeSearch({ sessions, userId, workouts, isLoading, error, onClose, onRetry }: HomeSearchProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<SearchCategory>('all')
  const [visibleCount, setVisibleCount] = useState(20)
  const matchingSessions = filterSearchSessions(sessions, userId, category, query)
  const matchingWorkouts = filterSearchWorkouts(workouts, category, query)
  const results = [...matchingSessions.map((session) => ({ key: `session-${session.id}`, content: <SessionCard session={session} to={getSessionPath(session.id)} /> })), ...matchingWorkouts.map((workout) => ({ key: `workout-${workout.id}`, content: <article className="home-search__workout"><span>Ejercicio · {workout.type === 'DINAMICO' ? 'Dinámico' : 'Isométrico'}</span><h3>{workout.name}</h3>{workout.description && <p>{workout.description}</p>}</article> }))]
  const includesWorkouts = category === 'all' || category === 'workouts'

  useEffect(() => {
    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    dialog?.showModal()
    document.body.style.overflow = 'hidden'
    return () => { dialog?.close(); document.body.style.overflow = previousOverflow }
  }, [])

  return <dialog ref={dialogRef} className="home-search" aria-labelledby="home-search-title" onCancel={(event) => { event.preventDefault(); onClose() }}>
    <div className="home-search__container">
      <header className="home-search__header"><h2 id="home-search-title">Buscar</h2><IconButton label="Cerrar búsqueda" onClick={onClose}>✕</IconButton></header>
      <div className="home-search__filters">
        <div><label htmlFor="home-search-query">¿Qué quieres entrenar?</label><input id="home-search-query" type="search" placeholder="Busca sesiones o ejercicios" value={query} onChange={(event) => { setQuery(event.target.value); setVisibleCount(20) }} /></div>
        <div><label htmlFor="home-search-category">Mostrar</label><select id="home-search-category" value={category} onChange={(event) => { setCategory(event.target.value as SearchCategory); setVisibleCount(20) }}><option value="all">Todo</option><option value="private">Mis sesiones privadas</option><option value="public">Sesiones públicas</option><option value="workouts">Ejercicios</option></select></div>
      </div>
      {includesWorkouts && isLoading && <p role="status">Cargando ejercicios…</p>}
      {includesWorkouts && error && <div role="alert"><p>{error}</p><button className="home-action" type="button" onClick={onRetry}>Reintentar</button></div>}
      <p role="status">{results.length} resultados{includesWorkouts && (isLoading || error) ? ' disponibles de momento' : ''}</p>
      <div className="home-search__results">{results.slice(0, visibleCount).map((result) => <div key={result.key}>{result.content}</div>)}</div>
      {!results.length && !(includesWorkouts && (isLoading || error)) && <p>No hay resultados para esta búsqueda.</p>}
      {results.length > visibleCount && <button className="home-action" type="button" onClick={() => setVisibleCount(visibleCount + 20)}>Mostrar más resultados</button>}
    </div>
  </dialog>
}
