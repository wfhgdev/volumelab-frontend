import { LineChart, type ChartPoint } from '@/components/atoms/lineChart/LineChart'
import type { WeeklyVolumePoint } from '@/utils/weeklyVolume'

const MAX_POINTS = 10

type VolumeChartCardProps = {
  data: WeeklyVolumePoint[]
}

const numberFormatter = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 })

function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

export function VolumeChartCard({ data }: VolumeChartCardProps) {
  const entries = data.slice(-MAX_POINTS)
  const lastWeek = entries[entries.length - 1]

  const chartData: ChartPoint[] = entries.map((entry, index) => ({
    value: entry.total,
    label: `Semana ${index + 1}`,
    valueLabel: `${formatNumber(entry.total)} · dinámico ${formatNumber(
      entry.dynamic,
    )} · isométrico ${formatNumber(entry.isometric)}`,
  }))

  return (
    <section className="h-full rounded-2xl border border-line bg-surface p-4 shadow-[0_18px_50px_rgba(0,0,0,0.22)] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
            Evolución
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">
            Volumen semanal
          </h2>
        </div>
        <span className="rounded-full border border-accent/30 bg-accent-soft px-3 py-1 text-xs font-medium text-accent-light">
          {entries.length} {entries.length === 1 ? 'semana' : 'semanas'}
        </span>
      </div>

      <div className="mt-4 h-56 w-full sm:h-64">
        {chartData.length > 0 ? (
          <LineChart
            data={chartData}
            height={220}
            yAxisTitle="Volumen"
            ariaLabel="Volumen total por semana"
          />
        ) : (
          <p className="flex h-full items-center justify-center px-4 text-center text-sm text-muted">
            Sin entrenamientos todavía. Al registrar sesiones verás tu volumen semanal.
          </p>
        )}
      </div>

      {lastWeek && (
        <p className="mt-3 text-xs text-muted">
          Última semana:{' '}
          <span className="font-semibold text-accent-light">{formatNumber(lastWeek.total)}</span> ·
          dinámico {formatNumber(lastWeek.dynamic)} · isométrico {formatNumber(lastWeek.isometric)}
        </p>
      )}
    </section>
  )
}
