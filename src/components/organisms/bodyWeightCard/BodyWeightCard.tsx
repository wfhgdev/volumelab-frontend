import { useMemo, useState } from 'react'
import { Card } from '@/components/atoms/card/Card'
import { LineChart, type ChartPoint } from '@/components/atoms/lineChart/LineChart'
import { RegisterWeightButton } from '@/components/atoms/registerWeightButton/RegisterWeightButton'
import { PillToggleGroup } from '@/components/molecules/PillToggleGroup/PillToggleGroup'
import { SectionHeader } from '@/components/molecules/sectionHeader/SectionHeader'

type WeightValue = number | string
type Range = 'week' | 'month' | 'year'

type BodyWeightCardProps = {
  latestWeight: WeightValue | null
  data: Array<{ weight_kg: WeightValue; created_at: string }>
  onRegister: () => void
}

const RANGES: Array<{ id: Range; label: string }> = [
  { id: 'week', label: 'Semana' },
  { id: 'month', label: 'Mes' },
  { id: 'year', label: 'Año' },
]

const dayFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

const monthFormatter = new Intl.DateTimeFormat('es-ES', {
  month: 'short',
  timeZone: 'UTC',
})

function toNumber(value: WeightValue | null): number | null {
  if (value === null || value === undefined || value === '') return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function startOfWeek(date: Date): Date {
  const result = new Date(date)
  const weekday = result.getUTCDay()
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday
  result.setUTCDate(result.getUTCDate() + mondayOffset)
  result.setUTCHours(0, 0, 0, 0)
  return result
}

function bucketKey(date: Date, range: Range): string {
  if (range === 'year') return String(date.getUTCFullYear())
  if (range === 'month') {
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
  }
  return startOfWeek(date).toISOString().slice(0, 10)
}

function bucketLabel(key: string, range: Range): string {
  if (range === 'year') return key
  if (range === 'month') {
    const [year, month] = key.split('-').map(Number)
    const label = monthFormatter.format(new Date(Date.UTC(year, month - 1, 1)))
    return label.charAt(0).toUpperCase() + label.slice(1)
  }
  return dayFormatter.format(new Date(`${key}T00:00:00Z`))
}

function nextBucketKey(key: string, range: Range): string {
  if (range === 'year') return String(Number(key) + 1)
  if (range === 'month') {
    const [year, month] = key.split('-').map(Number)
    const date = new Date(Date.UTC(year, month, 1))
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
  }
  const date = new Date(`${key}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + 7)
  return date.toISOString().slice(0, 10)
}

function addMonths(key: string, delta: number): string {
  const [year, month] = key.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1 + delta, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

type WeightEntry = { weight_kg: WeightValue; created_at: string }
type WeightBucket = { sum: number; count: number }

function findLastWeightBeforeMonth(
  sortedEntries: ReadonlyArray<WeightEntry>,
  startMonthKey: string,
): number | null {
  let baseline: number | null = null
  for (const entry of sortedEntries) {
    const value = toNumber(entry.weight_kg)
    if (value === null) continue
    if (entry.created_at.slice(0, 7) < startMonthKey) {
      baseline = value
    }
  }
  return baseline
}

function buildMonthlyCarriedWeightPoints(
  sortedEntries: ReadonlyArray<WeightEntry>,
  buckets: ReadonlyMap<string, WeightBucket>,
): ChartPoint[] {
  const now = new Date()
  const currentKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`
  const startKey = addMonths(currentKey, -3)
  const windowKeys = [0, 1, 2, 3].map((offset) => addMonths(startKey, offset))

  let carriedWeight = findLastWeightBeforeMonth(sortedEntries, startKey)

  return windowKeys.map((key) => {
    const bucket = buckets.get(key)
    if (bucket) {
      carriedWeight = Number((bucket.sum / bucket.count).toFixed(2))
    }
    if (carriedWeight === null) {
      return { value: null, label: bucketLabel(key, 'month') }
    }
    return {
      value: carriedWeight,
      label: bucketLabel(key, 'month'),
      valueLabel: `${carriedWeight.toFixed(1)} kg`,
    }
  })
}

function buildRecentBucketWeightPoints(
  buckets: ReadonlyMap<string, WeightBucket>,
  range: Exclude<Range, 'month'>,
): ChartPoint[] {
  const keys = [...buckets.keys()].sort((first, second) => first.localeCompare(second))
  if (keys.length === 0) return []

  const displayKeys = [...keys]
  const targetCount = range === 'week' ? 4 : 2
  while (displayKeys.length < targetCount) {
    displayKeys.push(nextBucketKey(displayKeys[displayKeys.length - 1], range))
  }

  return displayKeys.map((key) => {
    const bucket = buckets.get(key)
    if (!bucket) {
      return { value: null, label: bucketLabel(key, range) }
    }
    const average = bucket.sum / bucket.count
    return {
      value: Number(average.toFixed(2)),
      label: bucketLabel(key, range),
      valueLabel: `${average.toFixed(1)} kg`,
    }
  })
}

function sortWeightEntriesByDate(data: ReadonlyArray<WeightEntry>): WeightEntry[] {
  return [...data].sort(
    (first, second) =>
      new Date(first.created_at).getTime() - new Date(second.created_at).getTime(),
  )
}

function extractRecordedWeights(data: ReadonlyArray<WeightEntry>): number[] {
  return sortWeightEntriesByDate(data)
    .map((entry) => toNumber(entry.weight_kg))
    .filter((value): value is number => value !== null)
}

function groupWeights(
  data: BodyWeightCardProps['data'],
  range: Range,
): ChartPoint[] {
  const buckets = new Map<string, WeightBucket>()
  const sorted = sortWeightEntriesByDate(data)

  for (const entry of sorted) {
    const value = toNumber(entry.weight_kg)
    if (value === null) continue
    const date = new Date(`${entry.created_at.slice(0, 10)}T00:00:00Z`)
    const key = bucketKey(date, range)
    const bucket = buckets.get(key) ?? { sum: 0, count: 0 }
    bucket.sum += value
    bucket.count += 1
    buckets.set(key, bucket)
  }

  if (range === 'month') {
    return buildMonthlyCarriedWeightPoints(sorted, buckets)
  }

  return buildRecentBucketWeightPoints(buckets, range)
}

export function BodyWeightCard({ latestWeight, data, onRegister }: BodyWeightCardProps) {
  const [range, setRange] = useState<Range>('week')
  const chartData = useMemo(() => groupWeights(data, range), [data, range])
  const recordedWeights = useMemo(() => extractRecordedWeights(data), [data])

  const latest = toNumber(latestWeight) ?? recordedWeights[recordedWeights.length - 1] ?? null
  const previous = recordedWeights.length > 1 ? recordedWeights[recordedWeights.length - 2] : null
  const trend = latest !== null && previous !== null ? latest - previous : null

  return (
    <Card className="flex h-full flex-col">
      <SectionHeader
        eyebrow="Peso corporal"
        title="Último registro"
        action={
          trend !== null ? (
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                trend <= 0
                  ? 'bg-accent-soft text-accent-light'
                  : 'bg-danger/10 text-danger'
              }`}
            >
              {trend <= 0 ? '▼' : '▲'} {Math.abs(trend).toFixed(1)} kg
            </span>
          ) : undefined
        }
      />

      <div className="mt-5 flex items-end gap-2">
        <p className="text-5xl leading-none font-bold tracking-tight text-white">
          {latest?.toFixed(1) ?? '--'}
        </p>
        <span className="mb-1 text-lg text-accent-light">kg</span>
      </div>

      <PillToggleGroup<Range>
        options={RANGES}
        activeId={range}
        onChange={setRange}
        ariaLabel="Rango temporal del peso corporal"
        className="mt-4"
      />

      <div className="mt-4 h-44 w-full">
        <LineChart
          data={chartData}
          height={176}
          yAxisTitle="kg"
          ariaLabel={`Peso corporal por ${RANGES.find((option) => option.id === range)?.label.toLowerCase()}`}
        />
      </div>

      <div className="mt-auto pt-5">
        <RegisterWeightButton onClick={onRegister} />
      </div>
    </Card>
  )
}
