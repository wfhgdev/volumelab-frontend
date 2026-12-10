import { matchPath } from 'react-router-dom'
import { PATHS } from '../routes/paths.ts'

export const navigationItems = [
  { to: PATHS.HOME, label: 'Inicio' },
  { to: PATHS.PLANNING, label: 'Mesociclos' },
  { to: PATHS.TRAINING_WEEKS, label: 'Semanas' },
  { to: PATHS.ACTIVE_SESSION, label: 'Sesiones' },
  { to: PATHS.PROGRESS, label: 'Progreso' },
  { to: PATHS.CATALOG, label: 'Catálogo' },
  { to: PATHS.ACCOUNT, label: 'Mi cuenta' },
  { to: PATHS.ABOUT, label: 'Acerca de' },
] as const

export function getActiveNavigationPath(pathname: string): string | undefined {
  if (matchPath({ path: PATHS.SESSION_DETAIL, end: false }, pathname)) return PATHS.ACTIVE_SESSION
  const catalogPaths = [PATHS.CATALOG, PATHS.CREATE_EXERCISE, PATHS.EXERCISE_DETAIL]
  if (catalogPaths.some((path) => matchPath({ path, end: false }, pathname))) {
    return PATHS.CATALOG
  }
  return navigationItems.find((item) => matchPath({ path: item.to, end: false }, pathname))?.to
}
