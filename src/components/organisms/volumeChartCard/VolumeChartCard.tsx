import { LineChart } from '@/components/atoms/lineChart/LineChart'

const VIEW_WIDTH = 600
const VIEW_HEIGHT = 200
const MAX_POINTS = 10

type VolumeChartCardProps = {
  data: Array<{ weight_kg: number; created_at: string }>
}

function buildPoints(data: VolumeChartCardProps['data']): string | null {
  const values = data.slice(-MAX_POINTS).map((entry) => entry.weight_kg)
  if (values.length < 2) return null

  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * VIEW_WIDTH
      const y = VIEW_HEIGHT - 12 - ((value - min) / range) * (VIEW_HEIGHT - 32)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

function buildLabels(data: VolumeChartCardProps['data']): string[] {
  const entries = data.slice(-MAX_POINTS)
  const formatter = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' })
  return [0, 1, 2, 3].map((step) => {
    const index = Math.round((step / 3) * (entries.length - 1))
    return formatter.format(new Date(entries[index].created_at))
  })
}

export function VolumeChartCard({ data }: VolumeChartCardProps) {
  const points = buildPoints(data)

  return (
    <section className="h-full rounded-2xl border border-line bg-surface p-4 shadow-[0_18px_50px_rgba(0,0,0,0.22)] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
            Evolución
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">Volumen semanal · kg</h2>
        </div>
        <span className="rounded-full border border-accent/30 bg-accent-soft px-3 py-1 text-xs font-medium text-accent-light">
          {data.length} {data.length === 1 ? 'registro' : 'registros'}
        </span>
      </div>

      <div className="mt-4 h-44 w-full sm:h-56">
        <div className="relative h-full w-full rounded-xl border border-divider bg-surface-2/40 p-3">
          <div className="pointer-events-none absolute inset-3 flex flex-col justify-between py-3">
            <div className="border-t border-divider/70" />
            <div className="border-t border-divider/70" />
            <div className="border-t border-divider/70" />
            <div className="border-t border-divider/70" />
          </div>
          {points ? (
            <LineChart points={points} width={VIEW_WIDTH} height={VIEW_HEIGHT} />
          ) : (
            <p className="relative flex h-full items-center justify-center text-sm text-muted">
              Sin datos todavía. Registra tu primer peso para ver tu evolución.
            </p>
          )}
        </div>
      </div>

      {points && (
        <div className="mt-3 flex justify-between px-1 text-xs text-muted">
          {buildLabels(data).map((label, index) => (
            <span key={index}>{label}</span>
          ))}
        </div>
      )}
    </section>
  )
}
