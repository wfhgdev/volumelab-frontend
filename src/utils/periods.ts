export type Period = 'day' | 'week'

export const MAX_DAY_POINTS = 7
export const MAX_WEEK_POINTS = 4

export function localTodayKey(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function localCurrentWeekStartKey(): string {
  const now = new Date()
  const date = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  const weekday = date.getUTCDay()
  const diff = weekday === 0 ? -6 : 1 - weekday
  date.setUTCDate(date.getUTCDate() + diff)
  return date.toISOString().slice(0, 10)
}

export function getDayKey(dateString: string): string {
  return dateString.slice(0, 10)
}

export function startOfWeekKey(dateString: string): string {
  const [year, month, day] = dateString.slice(0, 10).split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const weekday = date.getUTCDay()
  const diff = weekday === 0 ? -6 : 1 - weekday
  date.setUTCDate(date.getUTCDate() + diff)
  return date.toISOString().slice(0, 10)
}

export function formatDayLabel(dateKey: string): string {
  // YYYY-MM-DD -> DD/MM
  return `${dateKey.slice(8, 10)}/${dateKey.slice(5, 7)}`
}

export function addDays(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function enumerateDayKeys(start: string, end: string): string[] {
  const keys: string[] = []
  let current = start
  for (let i = 0; i < 370 && current <= end; i += 1) {
    keys.push(current)
    current = addDays(current, 1)
  }
  return keys
}

export function enumerateWeekKeys(start: string, end: string): string[] {
  const keys: string[] = []
  let current = start
  for (let i = 0; i < 120 && current <= end; i += 1) {
    keys.push(current)
    current = addDays(current, 7)
  }
  return keys
}

export function getPeriodWindowKeys(period: Period, maxPoints: number): string[] {
  const end = period === 'day' ? localTodayKey() : localCurrentWeekStartKey()
  const start =
    period === 'day' ? addDays(end, -(maxPoints - 1)) : addDays(end, -7 * (maxPoints - 1))
  const allKeys =
    period === 'day' ? enumerateDayKeys(start, end) : enumerateWeekKeys(start, end)
  return allKeys.slice(-maxPoints)
}

export type EmptyChartPoint = {
  value: number
  label: string
  valueLabel: string
}

export function buildEmptyChartPoints(period: Period, zeroValueLabel: string): EmptyChartPoint[] {
  const maxPoints = period === 'day' ? MAX_DAY_POINTS : MAX_WEEK_POINTS
  return getPeriodWindowKeys(period, maxPoints).map((key) => ({
    value: 0,
    label: formatDayLabel(key),
    valueLabel: zeroValueLabel,
  }))
}
