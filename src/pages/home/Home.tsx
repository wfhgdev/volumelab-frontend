import { useEffect, useState } from 'react'
import { HomeHeader } from '@/components/organisms/HomeHeader/HomeHeader'
import { HomeSearch } from '@/components/organisms/HomeSearch/HomeSearch'
import { Carousel } from '@/components/organisms/Carousel/Carousel'
import { SessionCard } from '@/components/molecules/SessionCard/SessionCard'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { fetchHomeData, fetchSearchWorkouts } from '@/services/homeService'
import { getCurrentWeeks, getLocalDate, getOwnSessions } from '@/utils/homeData'
import { getSessionPath } from '@/utils/sessionNavigation'
import type { HomeData, Workout } from '@/types/home'
import './Home.css'

export function Home({ onLogout }: { onLogout: () => void }) {
  const [data, setData] = useState<HomeData | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [isSearchLoading, setIsSearchLoading] = useState(true)
  const [searchError, setSearchError] = useState('')
  const [searchAttempt, setSearchAttempt] = useState(0)
  const [selectedWeekId, setSelectedWeekId] = useState<number | null>(null)
  const [today, setToday] = useState(getLocalDate)

  useEffect(() => {
    const controller = new AbortController()
    fetchHomeData(controller.signal).then((result) => {
      if (!controller.signal.aborted) setData(result)
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'No se pudo cargar tu inicio.')
    })
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    const timer = window.setInterval(() => setToday(getLocalDate()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!isSearchOpen) return
    const controller = new AbortController()
    fetchSearchWorkouts(controller.signal).then((result) => {
      if (!controller.signal.aborted) { setWorkouts(result); setIsSearchLoading(false) }
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) { setSearchError(failure instanceof Error ? failure.message : 'No se pudo cargar el catálogo.'); setIsSearchLoading(false) }
    })
    return () => controller.abort()
  }, [isSearchOpen, searchAttempt])

  const ownSessions = data ? getOwnSessions(data.sessions, data.user.id) : []
  const weeks = data ? getCurrentWeeks(data.weeks, today).sort((first, second) => second.start_date.localeCompare(first.start_date) || second.id - first.id) : []
  const currentWeek = weeks.find((week) => week.id === selectedWeekId) || weeks[0]
  const weekSessions = currentWeek ? ownSessions.filter((session) => session.week_id === currentWeek.id) : []
  const publicSessions = data?.sessions.filter((session) => session.public).slice(0, 6) || []

  function openSearch() { setSearchError(''); setIsSearchLoading(true); setIsSearchOpen(true) }

  return <AppLayout header={<HomeHeader name={data?.user.name} onSearch={openSearch} onLogout={onLogout} />} mainClassName="home-content">
    {!data && !error && <p role="status">Cargando tu inicio…</p>}
    {error && <div role="alert"><p>{error}</p><button className="home-action" type="button" onClick={() => { setError(''); setAttempt(attempt + 1) }}>Reintentar</button></div>}
    {data && <>
      <Carousel title="Descubre sesiones" featured items={publicSessions.map((session) => <SessionCard key={session.id} session={session} to={getSessionPath(session.id)} />)} emptyMessage="Todavía no hay sesiones públicas para descubrir." />
      <div>
        {weeks.length > 1 && <div className="home-week-picker"><label htmlFor="current-week-picker">Mesociclo y semana</label><select id="current-week-picker" value={currentWeek.id} onChange={(event) => setSelectedWeekId(Number(event.target.value))}>{weeks.map((week) => <option value={week.id} key={week.id}>{week.mesocycleName} · Semana {week.week_order}</option>)}</select></div>}
        <Carousel id="current-week" title={currentWeek ? `Semana actual · Sem ${currentWeek.week_order}` : 'Semana actual'} items={weekSessions.map((session) => <SessionCard key={session.id} session={session} to={getSessionPath(session.id)} />)} emptyMessage={currentWeek ? 'Aún no tienes sesiones en esta semana.' : 'No tienes una semana de entrenamiento activa para hoy.'} />
      </div>
      <Carousel id="recent-sessions" title="Últimas sesiones" items={ownSessions.slice(0, 12).map((session) => <SessionCard key={session.id} session={session} to={getSessionPath(session.id)} />)} emptyMessage="Todavía no has registrado sesiones de entrenamiento." />
    </>}
    {isSearchOpen && <HomeSearch sessions={data?.sessions || []} userId={data?.user.id || 0} workouts={workouts} isLoading={isSearchLoading} error={searchError || error} onClose={() => setIsSearchOpen(false)} onRetry={() => { setSearchError(''); setIsSearchLoading(true); setSearchAttempt(searchAttempt + 1) }} />}
  </AppLayout>
}
