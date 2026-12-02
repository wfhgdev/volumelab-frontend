import { useState } from 'react'
import { Card } from '@/components/atoms/card/Card'
import { LineChart, type ChartPoint } from '@/components/atoms/lineChart/LineChart'
import { RegisterWeightButton } from '@/components/atoms/registerWeightButton/RegisterWeightButton'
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
    return monthFormatter.format(new Date(Date.UTC(year, month - 1, 1)))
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

function groupWeights(
  data: BodyWeightCardProps['data'],
  range: Range,
): ChartPoint[] {
  const buckets = new Map<string, { sum: number; count: number }>()
  const sorted = [...data].sort(
    (first, second) =>
      new Date(first.created_at).getTime() - new Date(second.created_at).getTime(),
  )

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

export function BodyWeightCard({ latestWeight, data, onRegister }: BodyWeightCardProps) {
  const [range, setRange] = useState<Range>('week')
  const chartData = groupWeights(data, range)
  const numericValues = chartData
    .map((point) => point.value)
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value))
  const latest = toNumber(latestWeight) ?? numericValues[numericValues.length - 1] ?? null
  const previous = numericValues.length > 1 ? numericValues[numericValues.length - 2] : null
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

      <div className="mt-4 flex gap-2" role="group" aria-label="Rango temporal del peso corporal">
        {RANGES.map((option) => {
          const active = option.id === range
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setRange(option.id)}
              aria-pressed={active}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light ${
                active
                  ? 'bg-accent text-on-accent'
                  : 'border border-line text-muted hover:border-accent-light hover:text-accent-light'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>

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
