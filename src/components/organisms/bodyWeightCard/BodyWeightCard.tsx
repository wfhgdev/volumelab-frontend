import { LineChart, type ChartPoint } from '@/components/atoms/lineChart/LineChart'
import { RegisterWeightButton } from '@/components/atoms/registerWeightButton/RegisterWeightButton'

const MAX_POINTS = 8

type WeightValue = number | string

type BodyWeightCardProps = {
  latestWeight: WeightValue | null
  data: Array<{ weight_kg: WeightValue; created_at: string }>
  onRegister: () => void
}

const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

function toNumber(value: WeightValue | null): number | null {
  if (value === null || value === undefined || value === '') return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function formatWeightDate(createdAt: string): string {
  const datePart = createdAt.slice(0, 10)
  return dateFormatter.format(new Date(`${datePart}T00:00:00Z`))
}

export function BodyWeightCard({ latestWeight, data, onRegister }: BodyWeightCardProps) {
  const chartData: ChartPoint[] = data
    .map((entry) => ({
      value: toNumber(entry.weight_kg),
      label: formatWeightDate(entry.created_at),
    }))
    .filter((point): point is ChartPoint => point.value !== null)
    .slice(-MAX_POINTS)
    .map((point) => ({
      ...point,
      valueLabel: `${point.value.toFixed(1)} kg`,
    }))

  const latest = toNumber(latestWeight) ?? chartData[chartData.length - 1]?.value ?? null
  const previous = chartData.length > 1 ? chartData[chartData.length - 2].value : null
  const trend = latest !== null && previous !== null ? latest - previous : null

  return (
    <section className="flex h-full flex-col rounded-2xl border border-line bg-surface p-4 shadow-[0_18px_50px_rgba(0,0,0,0.22)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
            Peso corporal
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">Último registro</h2>
        </div>
        {trend !== null && (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              trend <= 0
                ? 'bg-accent-soft text-accent-light'
                : 'bg-danger/10 text-danger'
            }`}
          >
            {trend <= 0 ? '▼' : '▲'} {Math.abs(trend).toFixed(1)} kg
          </span>
        )}
      </div>

      <div className="mt-5 flex items-end gap-2">
        <p className="text-5xl leading-none font-bold tracking-tight text-white">
          {latest?.toFixed(1) ?? '--'}
        </p>
        <span className="mb-1 text-lg text-accent-light">kg</span>
      </div>

      <div className="mt-4 h-36 w-full">
        <LineChart
          data={chartData}
          height={150}
          yAxisTitle="kg"
          ariaLabel="Peso corporal por fecha"
        />
      </div>

      <div className="mt-auto pt-5">
        <RegisterWeightButton onClick={onRegister} />
      </div>
    </section>
  )
}
