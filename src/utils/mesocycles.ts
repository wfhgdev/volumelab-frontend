import type { Mesocycle, MesocycleCreate, MesocycleStatus, TrainingWeek, WorkoutSession, WorkoutSet } from '../types/training.ts'
import { normalizeSearch } from './homeData.ts'
import { isValidIsoDate, sortMesocyclesForPicker } from './sessionMetadata.ts'

export const MESOCYCLE_STATUSES: readonly MesocycleStatus[] = ['PLANIFICADO', 'ACTIVO', 'FINALIZADO']

export type MesocycleDraft = { name: string; startDate: string; endDate: string; status: string }
export type MesocycleFormErrors = Partial<Record<keyof MesocycleDraft, string>>
export type MesocycleSessionSummary = { session: WorkoutSession; exerciseCount: number; totalSets: number; completedSets: number }

export function filterMesocycles(mesocycles: readonly Mesocycle[], query: string): Mesocycle[] {
  const search = normalizeSearch(query)
  return sortMesocyclesForPicker(mesocycles).filter((mesocycle) =>
    normalizeSearch(`${mesocycle.name} ${mesocycle.start_date} ${mesocycle.end_date}`).includes(search),
  )
}

export function validateMesocycle(draft: MesocycleDraft): { errors: MesocycleFormErrors; payload: MesocycleCreate | null } {
  const errors: MesocycleFormErrors = {}
  const name = draft.name.trim()
  if (!name || name.length > 200) errors.name = 'Escribe un nombre de entre 1 y 200 caracteres.'
  if (!isValidIsoDate(draft.startDate)) errors.startDate = 'Introduce una fecha de inicio válida.'
  if (!isValidIsoDate(draft.endDate)) errors.endDate = 'Introduce una fecha de fin válida.'
  if (!errors.startDate && !errors.endDate && draft.endDate < draft.startDate) {
    errors.endDate = 'La fecha de fin debe ser igual o posterior a la de inicio.'
  }
  if (!MESOCYCLE_STATUSES.includes(draft.status as MesocycleStatus)) errors.status = 'Selecciona un estado válido.'
  return {
    errors,
    payload: Object.keys(errors).length ? null : {
      name, start_date: draft.startDate, end_date: draft.endDate, status: draft.status as MesocycleStatus,
    },
  }
}

export function selectMesocycleWeek(weeks: readonly TrainingWeek[], selectedId: number | null, today: string): TrainingWeek | null {
  const sorted = [...weeks].sort((first, second) => first.week_order - second.week_order || first.id - second.id)
  return sorted.find((week) => week.id === selectedId)
    ?? sorted.find((week) => week.start_date <= today && today <= week.end_date)
    ?? sorted[0]
    ?? null
}

export function summarizeMesocycleSessions(sessions: readonly WorkoutSession[], sets: readonly WorkoutSet[], userId: number, weekId: number): MesocycleSessionSummary[] {
  const setsBySession = new Map<number, WorkoutSet[]>()
  for (const set of sets) {
    const group = setsBySession.get(set.session_id) ?? []
    group.push(set)
    setsBySession.set(set.session_id, group)
  }
  return sessions.filter((session) => session.user_id === userId && session.week_id === weekId)
    .sort((first, second) => first.session_date.localeCompare(second.session_date) || first.id - second.id)
    .map((session) => {
      const sessionSets = setsBySession.get(session.id) ?? []
      return {
        session,
        exerciseCount: new Set(sessionSets.map((set) => set.exercise_id)).size,
        totalSets: sessionSets.length,
        completedSets: sessionSets.filter((set) => set.completed).length,
      }
    })
}
