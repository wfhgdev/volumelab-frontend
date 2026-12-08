import type { Mesocycle, TrainingWeek } from '../types/training.ts'
import { normalizeSearchText } from './catalogSearch.ts'
import {
  formatShortDateEs,
  isValidIsoDate,
  sortMesocyclesForPicker,
} from './sessionMetadata.ts'

export type WeekLifecycleStatus = 'En curso' | 'Próxima' | 'Finalizada'

export type TrainingWeekFormValues = {
  mesocycleId: string
  weekOrder: string
  startDate: string
  endDate: string
}

export type TrainingWeekFormErrors = Partial<Record<keyof TrainingWeekFormValues, string>>

export type TrainingWeekValidationResult = {
  isValid: boolean
  errors: TrainingWeekFormErrors
  parsedMesocycleId: number | null
  parsedWeekOrder: number | null
}

export function getWeekStatusLabel(week: TrainingWeek, todayIso: string): WeekLifecycleStatus {
  if (todayIso < week.start_date) {
    return 'Próxima'
  }
  if (todayIso > week.end_date) {
    return 'Finalizada'
  }
  return 'En curso'
}

export function getNextWeekOrder(
  weeks: ReadonlyArray<TrainingWeek>,
  mesocycleId: number,
): number {
  let maxOrder = 0
  for (const week of weeks) {
    if (week.mesocycle_id === mesocycleId && week.week_order > maxOrder) {
      maxOrder = week.week_order
    }
  }
  return maxOrder + 1
}

export function sortTrainingWeeks(
  weeks: ReadonlyArray<TrainingWeek>,
  mesocycles: ReadonlyArray<Mesocycle>,
): TrainingWeek[] {
  const mesocycleRank = new Map<number, number>()
  sortMesocyclesForPicker(mesocycles).forEach((mesocycle, index) => {
    mesocycleRank.set(mesocycle.id, index)
  })

  return [...weeks].sort((first, second) => {
    const rankDiff =
      (mesocycleRank.get(first.mesocycle_id) ?? Number.MAX_SAFE_INTEGER) -
      (mesocycleRank.get(second.mesocycle_id) ?? Number.MAX_SAFE_INTEGER)
    if (rankDiff !== 0) {
      return rankDiff
    }
    const orderDiff = first.week_order - second.week_order
    if (orderDiff !== 0) {
      return orderDiff
    }
    return first.start_date.localeCompare(second.start_date)
  })
}

export function filterTrainingWeeks(
  weeks: ReadonlyArray<TrainingWeek>,
  mesocyclesById: ReadonlyMap<number, Mesocycle>,
  selectedMesocycleId: number | null,
  query: string,
): TrainingWeek[] {
  const byMesocycle =
    selectedMesocycleId === null
      ? [...weeks]
      : weeks.filter((week) => week.mesocycle_id === selectedMesocycleId)

  const normalizedQuery = normalizeSearchText(query)
  if (!normalizedQuery) {
    return byMesocycle
  }

  return byMesocycle.filter((week) => {
    const mesocycleName = mesocyclesById.get(week.mesocycle_id)?.name ?? ''
    const searchable = [
      `semana ${week.week_order}`,
      `sem ${week.week_order}`,
      mesocycleName,
      formatShortDateEs(week.start_date),
      formatShortDateEs(week.end_date),
      week.start_date,
      week.end_date,
    ].join(' ')
    return normalizeSearchText(searchable).includes(normalizedQuery)
  })
}

export function isWeekOutsideMesocycle(
  startDate: string,
  endDate: string,
  mesocycle: Mesocycle | undefined,
): boolean {
  if (!mesocycle || !isValidIsoDate(startDate) || !isValidIsoDate(endDate)) {
    return false
  }
  return startDate < mesocycle.start_date || endDate > mesocycle.end_date
}

export function validateTrainingWeekForm(
  values: TrainingWeekFormValues,
): TrainingWeekValidationResult {
  const errors: TrainingWeekFormErrors = {}

  const parsedMesocycleId = Number(values.mesocycleId)
  const validMesocycleId =
    Number.isInteger(parsedMesocycleId) && parsedMesocycleId > 0 ? parsedMesocycleId : null
  if (validMesocycleId === null) {
    errors.mesocycleId = 'Selecciona un mesociclo.'
  }

  const trimmedOrder = values.weekOrder.trim()
  const parsedWeekOrder = /^\d+$/.test(trimmedOrder) ? Number(trimmedOrder) : NaN
  const validWeekOrder =
    Number.isInteger(parsedWeekOrder) && parsedWeekOrder >= 1 ? parsedWeekOrder : null
  if (validWeekOrder === null) {
    errors.weekOrder = 'Introduce un número de semana válido (mínimo 1).'
  }

  const validStart = isValidIsoDate(values.startDate)
  if (!validStart) {
    errors.startDate = 'Introduce una fecha de inicio válida.'
  }

  const validEnd = isValidIsoDate(values.endDate)
  if (!validEnd) {
    errors.endDate = 'Introduce una fecha de fin válida.'
  } else if (validStart && values.endDate < values.startDate) {
    errors.endDate = 'La fecha de fin debe ser igual o posterior a la de inicio.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    parsedMesocycleId: validMesocycleId,
    parsedWeekOrder: validWeekOrder,
  }
}
