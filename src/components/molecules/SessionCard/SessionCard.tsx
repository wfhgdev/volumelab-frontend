import { Link } from 'react-router-dom'
import type { WorkoutSession } from '@/types/home'
import { formatSessionDate } from '@/utils/homeData'
import './SessionCard.css'

export function SessionCard({ session, to }: { session: WorkoutSession; to?: string }) {
  const content = <>
    <span className="session-card__visibility">{session.public ? 'Pública' : 'Privada'}</span>
    <div><h3>{session.title || 'Sesión de entrenamiento'}</h3><time dateTime={session.session_date}>{formatSessionDate(session.session_date)}</time></div>
    <p>{session.status === 'ABIERTO' ? 'En curso' : 'Finalizada'}</p>
    {session.observation && <p className="session-card__observation">{session.observation}</p>}
  </>

  if (to) {
    return <Link to={to} className="session-card session-card--link" aria-label={`Ver sesión: ${session.title || 'Sesión de entrenamiento'}, ${formatSessionDate(session.session_date)}`}>{content}</Link>
  }
  return <article className="session-card">{content}</article>
}
