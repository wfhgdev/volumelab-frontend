import { LineChart } from '@/components/atoms/lineChart/LineChart'
import { RegisterWeightButton } from '@/components/atoms/registerWeightButton/RegisterWeightButton'

const VIEW_WIDTH = 300
const VIEW_HEIGHT = 80
const MAX_POINTS = 8

type BodyWeightCardProps = {
  latestWeight: number | null
  data: Array<{ weight_kg: number; created_at: string }>
  onRegister: () => void
}

function buildPoints(data: BodyWeightCardProps['data']): string {
  const values = data.slice(-MAX_POINTS).map((entry) => entry.weight_kg)
  if (values.length < 2) return `0,${VIEW_HEIGHT / 2} ${VIEW_WIDTH},${VIEW_HEIGHT / 2}`

  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * VIEW_WIDTH
      const y = VIEW_HEIGHT - 6 - ((value - min) / range) * (VIEW_HEIGHT - 18)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function BodyWeightCard({ latestWeight, data, onRegister }: BodyWeightCardProps) {
  const previousWeight = data.length > 1 ? data[data.length - 2].weight_kg : null
  const trend =
    latestWeight !== null && previousWeight !== null ? latestWeight - previousWeight : null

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
          {latestWeight?.toFixed(1) ?? '--'}
        </p>
        <span className="mb-1 text-lg text-accent-light">kg</span>
      </div>

      <div className="mt-4 h-16 w-full">
        <LineChart points={buildPoints(data)} width={VIEW_WIDTH} height={VIEW_HEIGHT} />
      </div>

      <div className="mt-auto pt-5">
        <RegisterWeightButton onClick={onRegister} />
      </div>
    </section>
  )
}
