import { useState } from 'react'
import { Card } from '@/components/atoms/card/Card'
import { LineChart, type ChartPoint } from '@/components/atoms/lineChart/LineChart'
import { PillToggleGroup } from '@/components/molecules/PillToggleGroup/PillToggleGroup'
import { SectionHeader } from '@/components/molecules/sectionHeader/SectionHeader'
import type { WeeklyVolumePoint } from '@/utils/weeklyVolume'

const MAX_POINTS = 4

function formatWeekLabel(weekStart: string): string {
  // YYYY-MM-DD -> DD/MM
  return `${weekStart.slice(8, 10)}/${weekStart.slice(5, 7)}`
}

type VolumeMode = 'total' | 'dynamic' | 'isometric'

type VolumeChartCardProps = {
  data: WeeklyVolumePoint[]
}

const MODES: ReadonlyArray<{ id: VolumeMode; label: string }> = [
  { id: 'total', label: 'Total' },
  { id: 'dynamic', label: 'Dinámicos' },
  { id: 'isometric', label: 'Isométricos' },
]

const MODE_NAME: Record<VolumeMode, string> = {
  total: 'total',
  dynamic: 'dinámico',
  isometric: 'isométrico',
}

const numberFormatter = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 })

function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

export function VolumeChartCard({ data }: VolumeChartCardProps) {
  const [mode, setMode] = useState<VolumeMode>('total')
  const entries = data.slice(-MAX_POINTS)
  const lastWeek = entries[entries.length - 1]

  const chartData: ChartPoint[] = entries.map((entry) => {
    const value = entry[mode]
    return {
      value,
      label: formatWeekLabel(entry.weekStart),
      valueLabel:
        mode === 'total'
          ? `${formatNumber(entry.total)} · dinámico ${formatNumber(entry.dynamic)} · isométrico ${formatNumber(entry.isometric)}`
          : `${formatNumber(value)} · ${MODE_NAME[mode]}`,
    }
  })

  return (
    <Card className="h-full">
      <SectionHeader
        eyebrow="Evolución"
        title="Volumen semanal"
        wrap
        gap="lg"
        action={
          <span className="rounded-full border border-accent/30 bg-accent-soft px-3 py-1 text-xs font-medium text-accent-light">
            {entries.length} {entries.length === 1 ? 'semana' : 'semanas'}
          </span>
        }
      />

      <PillToggleGroup<VolumeMode>
        options={MODES}
        activeId={mode}
        onChange={setMode}
        ariaLabel="Tipo de volumen semanal"
        className="mt-4"
      />

      <div className="mt-4 h-56 w-full sm:h-64">
        {chartData.length > 0 ? (
          <LineChart
            data={chartData}
            height={220}
            yAxisTitle="Volumen"
            yAxisLabelOffset={-6}
            ariaLabel={`Volumen ${MODE_NAME[mode]} por semana`}
            startAtZero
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
          <span className="font-semibold text-accent-light">{formatNumber(lastWeek[mode])}</span>
          {mode === 'total' &&
            ` · dinámico ${formatNumber(lastWeek.dynamic)} · isométrico ${formatNumber(lastWeek.isometric)}`}
        </p>
      )}
    </Card>
  )
}
