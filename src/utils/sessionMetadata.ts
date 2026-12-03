import type { SessionSubtitleInfo } from '@/types/activeSession'
import type {
  Mesocycle,
  MesocycleStatus,
  TrainingWeek,
  WorkoutSession,
  WorkoutSessionUpdate,
} from '@/types/training'

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const MESOCYCLE_STATUS_LABELS: Record<MesocycleStatus, string> = {
  ACTIVO: 'Activo',
  PLANIFICADO: 'Planificado',
  FINALIZADO: 'Finalizado',
}

const MESOCYCLE_STATUS_ORDER: Record<MesocycleStatus, number> = {
  ACTIVO: 0,
  PLANIFICADO: 1,
  FINALIZADO: 2,
}

export type MesocycleWeekGroup = {
  mesocycle: Mesocycle
  label: string
  weeks: TrainingWeek[]
}

export type WeekWithMesocycle = {
  week: TrainingWeek
  mesocycle: Mesocycle
}

export type SessionMetadataDraft = {
  title: string
  sessionDate: string
  weekId: number | null
}

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false
  }
  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  )
}

export function formatShortDateEs(isoDate: string): string {
  if (!ISO_DATE_PATTERN.test(isoDate)) {
    return isoDate
  }
  const [, month, day] = isoDate.split('-')
  return `${day}/${month}`
}

export function getMesocycleStatusLabel(status: MesocycleStatus): string {
  return MESOCYCLE_STATUS_LABELS[status]
}

export function formatMesocycleGroupLabel(mesocycle: Mesocycle): string {
  return `${mesocycle.name} (${getMesocycleStatusLabel(mesocycle.status)})`
}

export function formatWeekOptionLabel(week: TrainingWeek): string {
  return `Sem ${week.week_order} · ${formatShortDateEs(week.start_date)} – ${formatShortDateEs(week.end_date)}`
}

export function sortMesocyclesForPicker(mesocycles: ReadonlyArray<Mesocycle>): Mesocycle[] {
  return [...mesocycles].sort((first, second) => {
    const statusDiff =
      MESOCYCLE_STATUS_ORDER[first.status] - MESOCYCLE_STATUS_ORDER[second.status]
    if (statusDiff !== 0) {
      return statusDiff
    }
    const dateDiff = second.start_date.localeCompare(first.start_date)
    if (dateDiff !== 0) {
      return dateDiff
    }
    return second.id - first.id
  })
}

export function buildMesocycleWeekGroups(
  mesocycles: ReadonlyArray<Mesocycle>,
  weeksByMesocycleId: Map<number, ReadonlyArray<TrainingWeek>>,
): MesocycleWeekGroup[] {
  const sortedMesocycles = sortMesocyclesForPicker(mesocycles)
  const groups: MesocycleWeekGroup[] = []

  for (const mesocycle of sortedMesocycles) {
    const weeks = [...(weeksByMesocycleId.get(mesocycle.id) ?? [])].sort(
      (first, second) => first.week_order - second.week_order,
    )
    if (weeks.length === 0) {
      continue
    }
    groups.push({
      mesocycle,
      label: formatMesocycleGroupLabel(mesocycle),
      weeks,
    })
  }

  return groups
}

export function indexWeeksWithMesocycles(
  groups: ReadonlyArray<MesocycleWeekGroup>,
): Map<number, WeekWithMesocycle> {
  const index = new Map<number, WeekWithMesocycle>()
  for (const group of groups) {
    for (const week of group.weeks) {
      index.set(week.id, { week, mesocycle: group.mesocycle })
    }
  }
  return index
}

export function isDateWithinWeek(
  isoDate: string,
  week: Pick<TrainingWeek, 'start_date' | 'end_date'>,
): boolean {
  if (!isValidIsoDate(isoDate)) {
    return true
  }
  return isoDate >= week.start_date && isoDate <= week.end_date
}

export function buildSessionMetadataPatch(
  session: WorkoutSession,
  draft: SessionMetadataDraft,
): { payload: WorkoutSessionUpdate; hasChanges: boolean } {
  const trimmedTitle = draft.title.trim()
  const nextTitle = trimmedTitle.length > 0 ? trimmedTitle : null
  const currentTitle = session.title ?? null

  const payload: WorkoutSessionUpdate = {}
  let hasChanges = false

  if (nextTitle !== currentTitle) {
    payload.title = nextTitle
    hasChanges = true
  }
  if (draft.sessionDate !== session.session_date) {
    payload.session_date = draft.sessionDate
    hasChanges = true
  }
  if (draft.weekId !== session.week_id) {
    payload.week_id = draft.weekId
    hasChanges = true
  }

  return { payload, hasChanges }
}

export function buildSubtitleInfoFromWeek(
  entry: WeekWithMesocycle | undefined,
): SessionSubtitleInfo | null {
  if (!entry) {
    return null
  }
  return {
    weekOrder: entry.week.week_order,
    mesocycleName: entry.mesocycle.name,
  }
}
