import { Link } from 'react-router-dom'
import type { WorkoutSession } from '@/types/home'
import { formatSessionDate } from '@/utils/homeData'
import { sessionEntryState } from '@/utils/sessionNavigation'
import './SessionCard.css'

export function SessionCard({ session, to, variant = 'carousel', exerciseCount }: { session: WorkoutSession; to?: string; variant?: 'carousel' | 'list'; exerciseCount?: number }) {
  const content = <>
    {variant === 'list' && <span className="session-card__date-tile" aria-hidden="true">{session.session_date.slice(8, 10)}</span>}
    <span className="session-card__visibility">{session.public ? 'Pública' : 'Privada'}</span>
    <div className="session-card__heading"><h3>{session.title || 'Sesión de entrenamiento'}</h3><time dateTime={session.session_date}>{formatSessionDate(session.session_date)}</time>{exerciseCount !== undefined && <span className="session-card__exercise-count"> · {exerciseCount} {exerciseCount === 1 ? 'ejercicio' : 'ejercicios'}</span>}</div>
    <p>{session.status === 'ABIERTO' ? 'En curso' : 'Finalizada'}</p>
    {session.observation && <p className="session-card__observation">{session.observation}</p>}
  </>

  if (to) {
    return <Link to={to} state={sessionEntryState} className={`session-card session-card--link session-card--${variant}`} aria-label={`Ver sesión: ${session.title || 'Sesión de entrenamiento'}, ${formatSessionDate(session.session_date)}`}>{content}</Link>
  }
  return <article className={`session-card session-card--${variant}`}>{content}</article>
}
